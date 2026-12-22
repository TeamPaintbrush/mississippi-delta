"""Turn raw OpenStreetMap roads into an unnamed road template (JSON + SVG preview).
Data (c) OpenStreetMap contributors, ODbL. Names are dropped on purpose: this is shape only."""
import json, math, collections, pathlib, sys
here = pathlib.Path(__file__).parent
# usage: python build_template.py [name lat lon]   (raw file is <name>/osm-raw.json)
name, LAT0, LON0 = (sys.argv[1], float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else ('', 34.1825, -90.5825)
here = here / name if name else here
raw = json.loads((here / 'osm-raw.json').read_text(encoding='utf-8'))
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110540
BX, BZ = 1500, 1450
def pt(g): return [round((g['lon'] - LON0) * KX, 1), round(-(g['lat'] - LAT0) * KY, 1)]   # x east, z south
# kind -> (width m, lanes, colour, casing)
ROAD = {'motorway': (22, 4), 'trunk': (20, 4), 'primary': (16, 4), 'secondary': (13, 2), 'tertiary': (10, 2),
        'unclassified': (8, 2), 'residential': (7, 2), 'service': (4.5, 1), 'track': (3.5, 1)}
ways = []; water = []; rail = []
for e in raw['elements']:
    t = e.get('tags', {}); g = [pt(p) for p in e.get('geometry', [])]
    g = [p for p in g if abs(p[0]) <= BX and abs(p[1]) <= BZ]
    if len(g) < 2: continue
    if 'highway' in t:
        h = t['highway'].replace('_link', '')
        if h not in ROAD: continue
        w, ln = ROAD[h]
        if h == 'service' and len(g) < 6: continue
        try: ln = int(t.get('lanes', ln))
        except ValueError: pass
        ways.append(dict(kind=t['highway'], lanes=ln, oneway=t.get('oneway') == 'yes', surface=t.get('surface', ''), bridge='bridge' in t, width=w, pts=g))
    elif 'waterway' in t: water.append(g)
    elif t.get('railway') == 'rail': rail.append(g)
(here / 'road-template.json').write_text(json.dumps(dict(
    source='OpenStreetMap contributors, ODbL', note='Names removed. Local metres: x east, z south, origin at the area centre.',
    roads=ways, waterways=water, rail=rail)), encoding='utf-8')
xs = [p[0] for w in ways for p in w['pts']]; zs = [p[1] for w in ways for p in w['pts']]
x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
S = 0.5; M = 40
W = (x1 - x0) * S + 2 * M; H = (z1 - z0) * S + 2 * M
def P(p): return f'{(p[0]-x0)*S+M:.1f},{(p[1]-z0)*S+M:.1f}'
def line(g): return 'M' + ' L'.join(P(p) for p in g)
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" width="{W:.0f}" height="{H:.0f}"><rect width="100%" height="100%" fill="#1b2420"/>']
for g in water: out.append(f'<path d="{line(g)}" fill="none" stroke="#2c5d6e" stroke-width="5" stroke-linecap="round"/>')
for g in rail: out.append(f'<path d="{line(g)}" fill="none" stroke="#8a7a5a" stroke-width="2" stroke-dasharray="6 4"/>')
order = ['track', 'service', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway']
srt = sorted(ways, key=lambda w: order.index(w['kind'].replace('_link', '')))
for w in srt: out.append(f'<path d="{line(w["pts"])}" fill="none" stroke="#6b5d8f" stroke-width="{w["width"]*S+2.4:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
for w in srt:
    dirt = w['surface'] in ('dirt', 'unpaved', 'gravel', 'ground') or w['kind'] == 'track'
    out.append(f'<path d="{line(w["pts"])}" fill="none" stroke="{"#7d6a4a" if dirt else "#3a3d46"}" stroke-width="{w["width"]*S:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
for w in srt:
    if w['lanes'] >= 2 and w['width'] >= 8:
        out.append(f'<path d="{line(w["pts"])}" fill="none" stroke="#e8e0a0" stroke-width="{0.7 if w["lanes"] < 4 else 1.3}" opacity=".8"/>')
        if w['lanes'] >= 4: out.append(f'<path d="{line(w["pts"])}" fill="none" stroke="#3a3d46" stroke-width=".6"/>')
out.append(f'<text x="14" y="{H-14:.0f}" font-size="11" fill="#9aa">Road shapes from OpenStreetMap contributors (ODbL). Names removed. {len(ways)} road segments, {(x1-x0)/1000:.1f} x {(z1-z0)/1000:.1f} km.</text></svg>')
(here / 'road-template.svg').write_text('\n'.join(out), encoding='utf-8')
c = collections.Counter(w['kind'] for w in ways)
print(len(ways), 'roads', dict(c), f'{x1-x0:.0f} x {z1-z0:.0f} m', 'svg', f'{W:.0f}x{H:.0f}')
