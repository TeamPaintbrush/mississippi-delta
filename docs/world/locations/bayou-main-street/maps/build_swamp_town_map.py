"""Draws swamp-town-map.svg and .html: the same 96-building town, spread out through bayou country.
Units match viewer/town/world.js (roughly metres). Run: python build_swamp_town_map.py"""
import math, random
from pathlib import Path
from xml.sax.saxutils import escape
R = random.Random(7)
S, X0, Z0, W_U, H_U = 2.7, -265, -200, 530, 410
def X(x): return (x - X0) * S
def Y(z): return (z - Z0) * S

def smooth(pts, n=14):
    """Catmull-Rom through points -> dense polyline."""
    p = [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            out.append((f(p[i-1][0], p[i][0], p[i+1][0], p[i+2][0]), f(p[i-1][1], p[i][1], p[i+1][1], p[i+2][1])))
    out.append(pts[-1]); return out
def at(line, t):
    i = min(int(t * (len(line) - 1)), len(line) - 2); return line[i]
def normal(line, t):
    i = min(int(t * (len(line) - 1)), len(line) - 2); (a, b), (c, d) = line[i], line[i+1]
    l = math.hypot(c-a, d-b) or 1; return -(d-b)/l, (c-a)/l, math.degrees(math.atan2(d-b, c-a))
def d_to(line, x, z): return min(math.hypot(x-a, z-b) for a, b in line[::2])

layers = {k: [] for k in ('ground','swamp','fields','water','roads','shadow','roofs','trees','labels')}
def poly(layer, line, color, w, cap='round', extra=''):
    pts = ' '.join(f'{X(x):.0f},{Y(z):.0f}' for x, z in line)
    layers[layer].append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="{w*S:.1f}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')
def label(x, z, s, size=14, bold=False, color='#2b2a1f'):
    layers['labels'].append(f'<text x="{X(x):.0f}" y="{Y(z):.0f}" font-size="{size}" fill="{color}" text-anchor="middle"{" font-weight=\"bold\"" if bold else ""} style="paint-order:stroke;stroke:#f3ecd2;stroke-width:3.5px">{escape(s)}</text>')

# water and swamp
bayou = smooth([(-265,70),(-200,60),(-140,84),(-80,68),(-20,80),(40,66),(100,84),(170,68),(265,96)])
poly('water', bayou, '#3e6d78', 19); poly('water', bayou, '#8dbcc0', 15)
oxbow = smooth([(150,-130),(190,-150),(215,-120),(200,-85),(165,-80)]); poly('water', oxbow, '#3e6d78', 14); poly('water', oxbow, '#8dbcc0', 10)
swamps = [((-215,125),(70,50)), ((195,150),(60,40)), ((-205,-115),(55,40)), ((60,185),(90,22))]
for (cx, cz), (rx, rz) in swamps:
    layers['swamp'].append(f'<ellipse cx="{X(cx):.0f}" cy="{Y(cz):.0f}" rx="{rx*S:.0f}" ry="{rz*S:.0f}" fill="#a3b284" stroke="#6f8156" stroke-width="2"/>')
    for _ in range(26):
        a, r = R.random()*6.28, R.random()
        x, z = cx + math.cos(a)*rx*r*.9, cz + math.sin(a)*rz*r*.9
        layers['swamp'].append(f'<path d="M{X(x):.0f} {Y(z):.0f} l-3 -8 M{X(x):.0f} {Y(z):.0f} l0 -10 M{X(x):.0f} {Y(z):.0f} l3 -8" stroke="#5d6e46" stroke-width="1.4" fill="none"/>')

# roads
ROADS = [
 ('Main Street','main',smooth([(-265,48),(-215,24),(-160,6),(-105,0),(105,0),(165,-8),(215,-30),(265,-36)],8)),
 ('North Highway','hwy',smooth([(165,-8),(150,-60),(140,-110),(152,-160),(142,-205)])),
 ('Depot Street','st',smooth([(-190,-74),(-150,-50),(-105,-42),(105,-42),(160,-50)],8)),
 ('Church Street','st',smooth([(-190,62),(-150,40),(-105,33),(105,33),(160,40),(215,62)],8)),
 ('West End Road','st',[(-105,-76),(-105,33)]), ('East Road','st',[(105,-42),(105,33)]),
 ('Canal Road','st',smooth([(-48,-76),(-48,33),(-50,70),(-44,106),(-48,130),(-44,160),(-50,190)])),
 ('Gin Road','st',smooth([(48,-76),(48,33),(52,70),(46,106),(54,130),(50,160),(46,190)])),
 ('Warehouse Row','st',smooth([(-190,-74),(-170,-84),(-105,-76),(105,-76),(160,-86)],8)),
 ('Porch Lane','lane',smooth([(-120,96),(-60,106),(0,98),(60,108),(125,100)])),
 ('Chapel Lane','lane',smooth([(-110,122),(-40,130),(20,121),(80,132),(135,126)])),
 ('Ballfield Lane','lane',smooth([(-90,152),(0,158),(70,152),(125,160)])),
 ('Bottom Road','lane',smooth([(-160,6),(-176,28),(-186,52),(-178,84)])),
 ('First Bottom','lane',smooth([(-182,30),(-150,34),(-120,31),(-105,33)])),
 ('Second Bottom','lane',smooth([(-182,54),(-150,56),(-128,44)])),
 ('Drive-in Road','lane',smooth([(-176,-4),(-190,-24),(-196,-46),(-194,-60),(-190,-74)])),
 ('Farm Road','lane',smooth([(160,40),(200,58),(240,52),(262,68)])),
 ('Back Alley','alley',[(-48,-25),(48,-25)]),
 ('Swamp trail','lane',smooth([(-80,160),(-140,165),(-200,150),(-230,128)])),
]
W = {'main':10.8,'hwy':8,'st':6,'lane':4.2,'alley':3}
for name, kind, line in ROADS:
    poly('roads', line, '#7b6f49', W[kind] + 1.6, 'butt'); 
for name, kind, line in ROADS:
    poly('roads', line, '#ebdfb6' if kind != 'hwy' else '#f1e6c0', W[kind], 'butt', f'><title>{name}</title></polyline><polyline style="display:none"' if False else '')
poly('roads', smooth([(-265,-53),(-150,-51),(0,-52),(150,-53),(265,-50)]), '#555', 1.1, 'butt')  # freight line
for x, z in ((-48,74),(48,70)): layers['roads'].append(f'<rect x="{X(x-4):.0f}" y="{Y(z-9):.0f}" width="{8*S:.0f}" height="{18*S:.0f}" fill="#b08d57" stroke="#4b2a1d" stroke-width="2"><title>Bayou bridge</title></rect>')

# buildings
placed = []
lots = []
def building(district, x, z, w=10, d=8, name='', built=False, rot=0):
    lots.append((district, x, z, w, d, name))
    placed.append((x, z, max(w, d))); counts[district] = counts.get(district, 0) + 1
    tr = f'transform="rotate({rot:.0f} {X(x):.0f} {Y(z):.0f})"'
    x0, y0, ww, hh = X(x-w/2), Y(z-d/2), w*S, d*S
    layers['shadow'].append(f'<rect x="{x0+4:.0f}" y="{y0+4:.0f}" width="{ww:.0f}" height="{hh:.0f}" fill="#0003" {tr}/>')
    roof = '#c0562f' if built else ('#a9a08a' if 'Industrial' in district else '#b9693f')
    layers['roofs'].append(f'<g {tr}><rect x="{x0:.0f}" y="{y0:.0f}" width="{ww:.0f}" height="{hh:.0f}" fill="{roof}" stroke="#4b2a1d" stroke-width="{2.4 if built else 1.4}"><title>{escape(name or district)}</title></rect>'
                          f'<line x1="{x0:.0f}" y1="{y0+hh/2:.0f}" x2="{x0+ww:.0f}" y2="{y0+hh/2:.0f}" stroke="#4b2a1d66" stroke-width="1.5"/></g>')
counts = {}
def along(line, n, district, side=0, off=9, w=9, d=8, skip=(.02,.98)):
    for i in range(n):
        t = skip[0] + (skip[1]-skip[0]) * (i + .5) / n
        x, z = at(line, t); nx, nz, ang = normal(line, t)
        s = (1 if i % 2 else -1) if side == 0 else side
        o = off + R.random() * 6
        building(district, x + nx*o*s, z + nz*o*s, w + R.random()*3, d + R.random()*2, rot=ang + R.uniform(-10, 10))

for x, z, w, d, n in [(-30,-15,12,10,"Sheriff's Office"), (-14,-15.8,14,11.6,'Delta General'), (3,-15,12,10,'Magnolia Diner'),
                      (20,-16,13,12,'Moss Motor'), (35,-15.5,10,11,'Picture House'), (-27,18,12,10,'River Mercantile'),
                      (3,20,9,8,'Willow Cottage'), (20,21,10,9,'The Porch')]: building('Downtown', x, z, w, d, n, True)
for x in (-82,-68,62,78): building('Downtown', x, -15)
for x in (-84,-70,-58,-37,-12,36,62,78): building('Downtown', x, 18, 10, 9)
for z, jit in ((-64,3), (-90,4)):
    for i in range(8): building('Industrial district', -84 + i*24 + R.uniform(-4,4), z + R.uniform(-jit,jit), 18, 12, rot=R.uniform(-4,4))
rl = {n: l for n, k, l in ROADS}
along(rl['Porch Lane'], 9, 'Old neighborhood'); along(rl['Chapel Lane'], 9, 'Old neighborhood'); along(rl['Ballfield Lane'], 8, 'Old neighborhood')
for n in ('Canal Road','Gin Road'): along(rl[n][-60:], 4, 'Old neighborhood', off=10)
along(rl['Bottom Road'], 4, 'Forgotten streets'); along(rl['First Bottom'], 5, 'Forgotten streets'); along(rl['Second Bottom'], 5, 'Forgotten streets')
for x, z, n in [(138,-22,'Gas station'),(210,-4,'Motel'),(214,-6,'House'),(236,-36,'House'),(196,40,'House'),(226,70,'Farmhouse'),
                (246,48,'Barn'),(172,70,'Farm shed'),(250,84,'Equipment shed'),(205,92,'House'),(160,95,'House'),(262,22,'House')]:
    building('Outskirts', x, z, 39 if n=='Motel' else 13 if n=='Barn' else 10, 9, n, rot=R.uniform(-12,12))
assert counts == {'Downtown':20,'Industrial district':16,'Old neighborhood':34,'Forgotten streets':14,'Outskirts':12}, counts

# Export the same map for the walkable town without rewriting the illustrations.
import sys
if '--game' in sys.argv:
    import json
    from math import hypot
    def samples(line):
        for (x,z),(a,b) in zip(line,line[1:]):
            n = max(1,math.ceil(hypot(a-x,b-z)))
            for i in range(n):
                yield x+(a-x)*i/n,z+(b-z)*i/n
    roads = [(name,W[kind],line) for name,kind,line in ROADS]
    # Keep the original block straight and align the two bridge decks.
    roads[0][2][:] = [(-265,48),(-215,24),(-160,6),(-105,0),(105,0),(165,-8),(215,-30),(265,-36)]
    spans = [(x,z,width/2) for _,width,line in roads for x,z in samples(line)]
    spans += [(x,z,width) for line,width in [(bayou,10),(oxbow,7),([(-265,-52),(265,-52)],2)] for x,z in samples(line)]
    through = [(x,z,width/2) for name,width,line in roads if name in ('Main Street','North Highway') for x,z in samples(line)]
    out = []
    for district,x,z,w,d,name in lots:
        w,d = round(w),round(d)
        if name=='Motel':
            out.append([district,210,-4,39,8,name])
            continue
        # Homes sit well back from the two through roads.
        home = district in ('Old neighborhood','Forgotten streets','Swamp trail') or name in ('House','Farmhouse')
        def clear(a,b):
            # The motor inn and its lot.
            if abs(a-210)<28+w/2 and -14-d/2<b<40+d/2: return False
            if home and any(math.hypot(a-u,b-v)<r+max(w,d)/2+14 for u,v,r in through): return False
            if abs(a)<46 and 8<b<30: return False
            if abs(a)>256 or b>200 or b< -190: return False
            if any(abs(a-u)<(w+ww)/2+2 and abs(b-v)<(d+dd)/2+2 for _,u,v,ww,dd,*_ in out): return False
            return all(abs(a-u)>w/2+r+1 or abs(b-v)>d/2+r+1 for u,v,r in spans)
        if len(out)>=8:
            x,z = next((round(x+i),round(z+j)) for i,j in offsets if clear(round(x+i),round(z+j)))
        else:
            offsets = sorted(((i,j) for i in range(-90,91) for j in range(-90,91)),key=lambda q:q[0]**2+q[1]**2)
        out.append([district,x,z,w,d,name])
    # The house that stood between the motor inn and the south road moves west.
    for lot in out:
        if lot[:3]==['Outskirts',205,45]:
            lot[1],lot[2]=170,24
    def rounded(line):
        return [[round(x,2),round(z,2)] for x,z in line]
    # Game-only additions beyond the original 96-site illustration.
    trailers = {(76,120),(-207,79),(-96,24)}
    vacant = {(-96,24),(-195,44),(-140,64),(-130,18),(-143,25),(-119,42),(-191,31),(-57,94),(94,144),(230,-44)}
    for lot in out:
        position = tuple(lot[1:3])
        if position in vacant or position in trailers:
            lot.append('vacant' if position in vacant else '')
        if position in trailers:
            lot.append('single-wide')
    for x,z,w,d,name in [
        (-113,154,9,10,'High Water Cottage'),
        (-128,155,11,8,'Cottonwood House'),
        (-160,152,10,9,'The Pump House'),
        (-177,145,11,9,'Last House on the Trail')
    ]:
        home = True
        x,z = next((x+i,z+j) for i,j in offsets if clear(x+i,z+j))
        out.append(['Swamp trail',x,z,w,d,name,'vacant'])
    data = dict(roads=[[name,width,rounded(line)] for name,width,line in roads],lots=out,bayou=rounded(bayou),oxbow=rounded(oxbow))
    (Path(__file__).resolve().parents[5]/'viewer/town/layout.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
    sys.exit()

# fields
layers['ground'].append('<defs><pattern id="rows" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="9" height="9" fill="#c4d08e"/><line x1="0" y1="4" x2="9" y2="4" stroke="#6d8a46" stroke-width="3"/></pattern></defs>')
for cx, cz, w, d in [(205,22,50,30),(230,100,46,32),(-150,-150,58,36),(40,-170,50,30),(-200,-70,40,28),(120,128,40,28)]:
    layers['fields'].append(f'<rect x="{X(cx-w/2):.0f}" y="{Y(cz-d/2):.0f}" width="{w*S:.0f}" height="{d*S:.0f}" fill="url(#rows)" stroke="#6d8a46" stroke-width="2" transform="rotate(18 {X(cx):.0f} {Y(cz):.0f})"/>')

# trees
road_pts = [p for _, _, l in ROADS for p in l[::2]]
def clear(x, z):
    if any(math.hypot(x-a, z-c) < 12 for a, c, _ in placed): return False
    if d_to(bayou, x, z) < 14 or d_to(oxbow, x, z) < 11: return False
    return all(math.hypot(x-a, z-b) > 9 for a, b in road_pts) and not (-110 < x < 110 and -48 < z < 38)
tries = 0
while len(layers['trees']) < 1500 and tries < 40000:
    tries += 1
    x, z = R.uniform(X0, X0+W_U), R.uniform(Z0, Z0+H_U)
    edge = min(x-X0, X0+W_U-x, z-Z0, Z0+H_U-z)
    inswamp = any(((x-cx)/rx)**2 + ((z-cz)/rz)**2 < 1 for (cx, cz), (rx, rz) in swamps)
    p = .85 if edge < 45 else .5 if inswamp else .07
    if R.random() > p or not clear(x, z): continue
    r = R.uniform(3.4, 6.2) if not inswamp else R.uniform(2.6, 4)
    col = ('#6c7d4a', '#3d4a2c') if inswamp else R.choice([('#5f9150','#2e4a2a'), ('#4f8349','#2e4a2a'), ('#6aa05a','#2e4a2a')])
    layers['trees'].append(f'<circle cx="{X(x):.0f}" cy="{Y(z):.0f}" r="{r*S:.1f}" fill="{col[0]}" stroke="{col[1]}" stroke-width="1.6"/>')
    if inswamp and R.random() < .5:   # hanging moss
        layers['trees'].append(f'<path d="M{X(x-r*.6):.0f} {Y(z)+2:.0f} q4 14 8 0" stroke="#b9c49a" stroke-width="2" fill="none"/>')

# labels
for x, z, s in [(0,-120,'INDUSTRIAL DISTRICT'),(0,175,'OLD NEIGHBORHOOD'),(-175,12,'FORGOTTEN STREETS'),(215,-60,'OUTSKIRTS'),(0,64,'THE BAYOU')]: label(x, z, s, 15, True)
label(0,-2,'MAIN STREET',13,True); label(-85,-47,'Depot Street',10); label(-190,-62,'Closed drive-in',11); label(-232,56,'← to Swamp Crossing',12,True,'#2b5964')
label(150,-196,'North to Levee Road ↑',12,True,'#2b5964'); label(-125,-55,'Freight line',10); label(-215,-122,'cypress swamp',11)
layers['labels'].append(f'<rect x="{X(-56):.0f}" y="{Y(-48):.0f}" width="{112*S:.0f}" height="{90*S:.0f}" fill="none" stroke="#c0562f" stroke-width="3" stroke-dasharray="10 6"/>')
label(0,-52,'Chapter One block',12,True,'#a03c1c')

order = ['ground','swamp','fields','water','roads','shadow','roofs','trees','labels']
body = '\n'.join(f'<g id="{k}">{"".join(layers[k])}</g>' for k in order)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W_U*S:.0f}" height="{H_U*S:.0f}" viewBox="0 0 {W_U*S:.0f} {H_U*S:.0f}" font-family="Georgia, serif">'
       f'<rect width="{W_U*S:.0f}" height="{H_U*S:.0f}" fill="#d9e0ae"/>{body}</svg>')
here = Path(__file__)
here.with_name('swamp-town-map.svg').write_text(svg, encoding='utf-8')
here.with_name('swamp-town-map.html').write_text(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bayou Main Street, spread out</title>
<style>body{{margin:0;padding:16px;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif}}svg{{width:100%;height:auto;border:2px solid #4b2a1d}}a{{color:#e8b84b}}label{{margin-right:14px}}</style></head><body>
<p><a href="../../../maps/delta-loop-map.html">◀ Delta Loop: all six locations</a></p><h1>Bayou Main Street · spread out in the swamp</h1><p>{sum(counts.values())} buildings. Layout study only; hover roads and buildings for names. <a href="road-map.html">Road map</a> · <a href="town-map.html">Schematic town</a> · <a href="chapter-one-map.html">Chapter One block</a></p>
<p><label><input type="checkbox" checked data-g="trees"> Trees</label><label><input type="checkbox" checked data-g="fields"> Fields</label><label><input type="checkbox" checked data-g="labels"> Labels</label></p>{svg}
<script>document.querySelectorAll('[data-g]').forEach(c=>c.onchange=()=>document.getElementById(c.dataset.g).style.display=c.checked?'':'none')</script></body></html>""", encoding='utf-8')
print(counts, len(layers['trees']), 'trees')
