"""Draws town-map.html and town-map.svg. Run: python build_town_map.py
Units match viewer/town/world.js (roughly metres). Building counts follow bayou-main-street.md."""
from pathlib import Path
from xml.sax.saxutils import escape
S, X0, Z0 = 3.2, -225, -120
def X(x): return (x - X0) * S
def Y(z): return (z - Z0) * S
out, counts = [], {}
def rect(cx, cz, w, d, fill, stroke='#111', dash=False, title=''):
    dd = ' stroke-dasharray="6 4"' if dash else ''
    t = f'<title>{escape(title)}</title>' if title else ''
    out.append(f'<rect x="{X(cx-w/2):.0f}" y="{Y(cz-d/2):.0f}" width="{w*S:.0f}" height="{d*S:.0f}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"{dd}>{t}</rect>')
def text(x, z, s, size=14, fill='#f1e8d0', bold=False):
    out.append(f'<text x="{X(x):.0f}" y="{Y(z):.0f}" font-size="{size}" fill="{fill}" text-anchor="middle"{" font-weight=\"bold\"" if bold else ""} style="paint-order:stroke;stroke:#1b211d;stroke-width:3px">{escape(s)}</text>')
def road(x1, z1, x2, z2, width, color='#4a504e'):
    out.append(f'<line x1="{X(x1):.0f}" y1="{Y(z1):.0f}" x2="{X(x2):.0f}" y2="{Y(z2):.0f}" stroke="{color}" stroke-width="{width*S:.0f}"/>')
def building(district, color, x, z, w=11, d=9, name='', built=False):
    counts[district] = counts.get(district, 0) + 1
    rect(x, z, w, d, color, '#f1e8d0' if built else '#111', not built, name or district)

# land, water, rail
rect(0, 68, 444, 9, '#3f5d5c', '#3f5d5c', title='Drainage canal'); text(-160, 70, 'Drainage canal', 12)
# roads: name, class, points. Edit here; both maps use this list.
ROADS = [
    ('Main Street', 'main', [(-225,0),(222,0)]),
    ('North Highway', 'highway', [(105,0),(105,-112)]),
    ('West End Road', 'street', [(-105,-100),(-105,33)]),
    ('East Road', 'street', [(105,0),(105,33)]),
    ('Depot Street', 'street', [(-105,-42),(105,-42)]),
    ('Church Street', 'street', [(-105,33),(105,33)]),
    ('Canal Road', 'street', [(-48,-76),(-48,150)]),
    ('Gin Road', 'street', [(48,-76),(48,150)]),
    ('Warehouse Row', 'street', [(-105,-76),(105,-76)]),
    ('Porch Lane', 'lane', [(-90,91),(90,91)]),
    ('Chapel Lane', 'lane', [(-90,109),(90,109)]),
    ('Ballfield Lane', 'lane', [(-90,127),(90,127)]),
    ('Bottom Road', 'lane', [(-200,0),(-200,45)]),
    ('First Bottom', 'lane', [(-200,23.5),(-105,23.5)]),
    ('Second Bottom', 'lane', [(-200,42.5),(-118,42.5),(-118,23.5)]),
    ('Drive-in Road', 'lane', [(-190,0),(-190,-18)]),
    ('Farm Road', 'lane', [(105,33),(200,33)]),
    ('Back Alley', 'alley', [(-48,-25),(48,-25)]),
]
STYLE = {'highway': (8, '#77756a'), 'main': (10.8, '#5d6562'), 'street': (6, '#565d5a'), 'lane': (4, '#6b6652'), 'alley': (3, '#8a7440')}
for name, kind, pts in ROADS:
    width, color = STYLE[kind]
    out.append(f'<polyline points="{" ".join(f"{X(x):.0f},{Y(z):.0f}" for x, z in pts)}" fill="none" stroke="{color}" stroke-width="{width*S:.0f}" stroke-linejoin="round" stroke-linecap="square"><title>{name}</title></polyline>')
for z in (-51, -53): road(-225, z, 222, z, .5, '#999')

base_layer = len(out)
out.append('<g id="buildings">')
built = [(-30,-15,12,10,"Sheriff's Office"), (-14,-15.8,14,11.6,'Delta General'), (3,-15,12,10,'Magnolia Diner'),
         (20,-16,13,12,'Moss Motor'), (35,-15.5,10,11,'Picture House'), (-27,18,12,10,'River Mercantile'),
         (3,20,9,8,'Willow Cottage'), (20,21,10,9,'The Porch')]
for x, z, w, d, n in built: building('Downtown', '#b0714f', x, z, w, d, n, True)
for x in (-82, -68, 62, 78): building('Downtown', '#8a5a40', x, -15)
for x in (-84, -70, -58, -38, -12, 36, 62, 78): building('Downtown', '#8a5a40', x, 18, 10, 9)
for z in (-66, -86):
    for i in range(8): building('Industrial district', '#6b5744', -84 + i*24, z, 18, 12)
for z, n in ((82, 9), (100, 9), (118, 8), (136, 8)):
    for i in range(n): building('Old neighborhood', '#5f7357', -80 + i*19, z, 9, 8)
for z, n in ((14, 5), (33, 5), (52, 4)):
    for i in range(n): building('Forgotten streets', '#66605a', -188 + i*17, z, 9, 8)
for x, z, n in [(118,-16,'Gas station'), (142,-16,'Motel'), (166,-16,'House'), (190,-16,'House'),
                (125,19,'House'), (149,19,'House'), (173,19,'House'), (197,19,'House'),
                (125,47,'Barn'), (149,47,'Farm shed'), (173,47,'Equipment shed'), (197,47,'Farmhouse')]:
    building('Outskirts', '#7a7048', x, z, 13, 9, n)

out.append('</g>')
buildings_end = len(out)

expected = {'Downtown': 20, 'Old neighborhood': 34, 'Forgotten streets': 14, 'Industrial district': 16, 'Outskirts': 12}
assert counts == expected, counts

rect(0, -3, 112, 56, 'none', '#e8b84b', title='Chapter One block')
text(0, 3, 'MAIN STREET', 16, bold=True); text(0, -35, 'Chapter One block', 14, '#e8b84b', True)
text(-72, -40, 'Depot Street', 11); text(-72, 36, 'Church Street', 11); text(-125, -53, 'Freight line', 11)
text(0, -98, 'INDUSTRIAL DISTRICT · warehouses and freight depot (Piney Woods Outlaws)', 15, bold=True)
text(0, 152, 'OLD NEIGHBORHOOD · porches, church, ball field', 15, bold=True)
text(-140, -12, 'FORGOTTEN STREETS', 15, bold=True); text(-154, 60, 'Drug houses at the far end', 12)
text(166, 64, 'OUTSKIRTS · motel, gas, farms', 15, bold=True)
rect(-190, -30, 46, 24, '#2f342f', '#c9bd93', True, 'Closed drive-in'); text(-190, -29, 'Closed drive-in', 13)
text(-198, -10, '← Swamp Crossing', 13, '#8fc4c9', True); text(150, -108, 'North to Levee Road ↑', 13, '#8fc4c9', True)

W, H = 447*S, 278*S
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}" font-family="Segoe UI, Arial, sans-serif">'
       f'<rect width="{W:.0f}" height="{H:.0f}" fill="#242c24"/>' + '\n'.join(out) + '</svg>')
here = Path(__file__)
here.with_name('town-map.svg').write_text(svg, encoding='utf-8')
rows = ''.join(f'<tr><td>{k}</td><td>{v}</td></tr>' for k, v in counts.items())
page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bayou Main Street town map</title>
<style>body{{margin:0;padding:16px;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif}}svg{{width:100%;height:auto}}td{{padding:2px 16px 2px 0}}a{{color:#e8b84b}}</style></head><body>
<p><a href="../../../maps/delta-loop-map.html">◀ Delta Loop: all six locations</a></p><h1>Bayou Main Street · whole town</h1><p>{sum(counts.values())} buildings. Bright outlines are built today; dashed buildings are proposed. Hover for names. <a href="chapter-one-map.html">Chapter One block in detail</a></p>
{svg}<table>{rows}</table></body></html>"""
here.with_name('town-map.html').write_text(page, encoding='utf-8')
print(sum(counts.values()), counts)

# road map: the same ground and roads, no buildings, every road named
spots = {'Main Street': (-150,1.5), 'North Highway': (128,-92), 'West End Road': (-105,-60), 'East Road': (105,18), 'Depot Street': (0,-40.5),
         'Church Street': (0,34.5), 'Canal Road': (-48,58), 'Gin Road': (48,58), 'Warehouse Row': (0,-74.5), 'Porch Lane': (0,92.5),
         'Chapel Lane': (0,110.5), 'Ballfield Lane': (0,128.5), 'Bottom Road': (-200,54), 'First Bottom': (-152,24.5), 'Second Bottom': (-158,43.5),
         'Drive-in Road': (-190,-21), 'Farm Road': (165,34.5), 'Back Alley': (0,-23.5), 'Freight line': (-150,-55)}
del out[base_layer:buildings_end]
out[:] = [e for e in out if not (e.startswith('<text') and any(f'>{t}<' in e for t in ('Depot Street','Church Street','MAIN STREET','Freight line','Chapter One block')))]

for name, (x, z) in spots.items():
    text(x, z, name, 13, bold=True)
for x in (-105, -48, 48, 105):
    out.append(f'<circle cx="{X(x):.0f}" cy="{Y(-52):.0f}" r="9" fill="#e8b84b" stroke="#111"><title>Rail crossing</title></circle>')
for x in (-48, 48):
    out.append(f'<circle cx="{X(x):.0f}" cy="{Y(68):.0f}" r="9" fill="#8fc4c9" stroke="#111"><title>Canal bridge</title></circle>')
text(-160, 100, 'Yellow dot: rail crossing · Blue dot: canal bridge', 13)
road_svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W:.0f}" height="{H:.0f}" viewBox="0 0 {W:.0f} {H:.0f}" font-family="Segoe UI, Arial, sans-serif">'
            f'<rect width="{W:.0f}" height="{H:.0f}" fill="#242c24"/>' + '\n'.join(out) + '</svg>')
here.with_name('road-map.svg').write_text(road_svg, encoding='utf-8')
here.with_name('road-map.html').write_text(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bayou Main Street road map</title>
<style>body{{margin:0;padding:16px;background:#1b211d;color:#f1e8d0;font:14px "Segoe UI",Arial,sans-serif}}svg{{width:100%;height:auto}}a{{color:#e8b84b}}</style></head><body>
<p><a href="../../../maps/delta-loop-map.html">◀ Delta Loop: all six locations</a></p><h1>Bayou Main Street · roads</h1><p>Proposed road network. <a href="town-map.html">Town with buildings</a> · <a href="chapter-one-map.html">Chapter One block</a></p>{road_svg}</body></html>""", encoding='utf-8')
